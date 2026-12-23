/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 97.60432766615146, "KoPercent": 2.3956723338485317};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7516490765171504, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e1b61199-913d-49df-9cd6-f5b774afb591"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=da66ed4f-b510-4625-b22b-911c693db90b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f7afaf91-e389-4c8f-a361-eaf73aa75034"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=32acc53f-2879-493f-b985-434a367388fe"], "isController": false}, {"data": [0.5625, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5625, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3cf1b25e-46f2-4137-830c-7072edb31505"], "isController": false}, {"data": [0.8125, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4547a30f-9e11-4bc2-baa7-45733a10a293"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.625, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/9b67aba4-46fa-46a6-81f5-d38fd21c1fd3"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.023809523809523808, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b197b745-adf3-402e-a15c-e24367751285"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6a785a6c-ca0b-488c-8395-2211d731ad3a"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/68f48db5-7b87-4a26-8136-4c2a47ee13c2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d81c9ac8-9beb-472f-90fe-650c8e4de262"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.22727272727272727, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8979009d-6059-4746-ace3-3cfbf29f9d61"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "register"], "isController": true}, {"data": [0.7941176470588235, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/21a58260-13af-49df-b753-e73ad8cb3d05"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f7afaf91-e389-4c8f-a361-eaf73aa75034"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e1b61199-913d-49df-9cd6-f5b774afb591"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.3018867924528302, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/3cf1b25e-46f2-4137-830c-7072edb31505"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/32acc53f-2879-493f-b985-434a367388fe"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.59375, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.47619047619047616, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a4453d6a-1b43-44c4-9430-821a2536d31a"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.22950819672131148, 500, 1500, "addBook"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/da66ed4f-b510-4625-b22b-911c693db90b"], "isController": false}, {"data": [0.9056603773584906, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.9811320754716981, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.46226415094339623, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9b67aba4-46fa-46a6-81f5-d38fd21c1fd3"], "isController": false}, {"data": [0.9085714285714286, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d81c9ac8-9beb-472f-90fe-650c8e4de262"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b197b745-adf3-402e-a15c-e24367751285"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1f69bfee-8c97-4591-a553-2a2b894fa369"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4547a30f-9e11-4bc2-baa7-45733a10a293"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8979009d-6059-4746-ace3-3cfbf29f9d61"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/69b1c0c4-74d7-4d9a-9791-c5de34ffa417"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=21a58260-13af-49df-b753-e73ad8cb3d05"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=68f48db5-7b87-4a26-8136-4c2a47ee13c2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6a785a6c-ca0b-488c-8395-2211d731ad3a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1294, 31, 2.3956723338485317, 425.7503863987641, 138, 5814, 148.0, 1121.0, 1380.25, 1792.8499999999983, 5.1110084169698125, 702.6347766488828, 3.7263076778188555], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 53, 0, 0.0, 2184.7169811320746, 1677, 6395, 2094.0, 2553.0, 2777.1999999999994, 6395.0, 0.24087295996509614, 289.85078285842354, 1.1843704623283782], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e1b61199-913d-49df-9cd6-f5b774afb591", 1, 0, 0.0, 483.0, 483, 483, 483.0, 483.0, 483.0, 483.0, 2.070393374741201, 0.37404567805383027, 1.427439182194617], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=da66ed4f-b510-4625-b22b-911c693db90b", 1, 0, 0.0, 621.0, 621, 621, 621.0, 621.0, 621.0, 621.0, 1.6103059581320451, 0.29092441626409016, 1.1102304750402576], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f7afaf91-e389-4c8f-a361-eaf73aa75034", 3, 0, 0.0, 349.0, 234, 493, 320.0, 493.0, 493.0, 493.0, 0.037345018174575514, 0.031133005060249967, 0.02394846543096151], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=32acc53f-2879-493f-b985-434a367388fe", 1, 0, 0.0, 540.0, 540, 540, 540.0, 540.0, 540.0, 540.0, 1.8518518518518519, 0.33456307870370366, 1.2767650462962963], "isController": false}, {"data": ["deleteBook", 16, 3, 18.75, 536.1875000000001, 142, 1066, 503.0, 926.7000000000002, 1066.0, 1066.0, 0.09053972996525537, 0.018296938837583043, 0.06072638504566598], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 3, 18.75, 536.1875000000001, 142, 1066, 503.0, 926.7000000000002, 1066.0, 1066.0, 0.09088017448993502, 0.018365738387217702, 0.0609547264080747], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 15, 0, 0.0, 252.26666666666665, 139, 427, 142.0, 424.6, 427.0, 427.0, 0.09824147755182239, 0.04596114958902315, 0.054928242787438186], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 15, 0, 0.0, 143.2, 140, 145, 143.0, 145.0, 145.0, 145.0, 0.09841357320001574, 0.07313743086446482, 0.049399000610164154], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 15, 0, 0.0, 244.53333333333336, 139, 990, 141.0, 903.0, 990.0, 990.0, 0.09796366201230423, 3.86349294335088, 0.0565650858324952], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 15, 0, 0.0, 345.86666666666673, 139, 1528, 143.0, 1204.0000000000002, 1528.0, 1528.0, 0.09752989291217758, 11.72379158430809, 0.05621937967737111], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3cf1b25e-46f2-4137-830c-7072edb31505", 1, 0, 0.0, 1002.0, 1002, 1002, 1002.0, 1002.0, 1002.0, 1002.0, 0.998003992015968, 0.18030345558882235, 0.6880769710578842], "isController": false}, {"data": ["goToProfile", 16, 3, 18.75, 248.93750000000003, 140, 406, 243.0, 379.40000000000003, 406.0, 406.0, 0.09031638960232564, 0.14011057583754338, 0.05837159725946205], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4547a30f-9e11-4bc2-baa7-45733a10a293", 1, 0, 0.0, 465.0, 465, 465, 465.0, 465.0, 465.0, 465.0, 2.150537634408602, 0.3885248655913978, 1.4826948924731183], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 175.64705882352945, 139, 426, 143.0, 422.0, 426.0, 426.0, 0.0973096737263881, 0.0723170524470521, 0.048844894819690905], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 5, 0, 0.0, 1061.6, 976, 1126, 1107.0, 1126.0, 1126.0, 1126.0, 0.02832171199084642, 8.327523694652294, 0.0161522263697796], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 207.35294117647055, 140, 423, 143.0, 421.4, 423.0, 423.0, 0.09715951305938161, 0.034581821169343316, 0.05493129179287878], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 5, 0, 0.0, 1136.2, 977, 1333, 1123.0, 1333.0, 1333.0, 1333.0, 0.028318985047575896, 25.481472525274693, 0.016123015901110104], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 5, 0, 0.0, 368.8, 140, 430, 425.0, 430.0, 430.0, 430.0, 0.028431707039690664, 0.05031079409757761, 0.015742947159672466], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 14, 0, 0.0, 190.5, 140, 538, 143.0, 476.0, 538.0, 538.0, 0.06577031128148754, 0.04887813172383986, 0.03301361327996542], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 14, 0, 0.0, 181.42857142857144, 139, 423, 142.0, 420.5, 423.0, 423.0, 0.06589382621915345, 0.01763174646879692, 0.037580072765610956], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 14, 0, 0.0, 181.85714285714286, 140, 421, 142.0, 420.0, 421.0, 421.0, 0.06589320593980184, 0.017760278163462217, 0.03873799802320382], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 14, 0, 0.0, 221.64285714285714, 138, 424, 144.0, 424.0, 424.0, 424.0, 0.06580586330242025, 0.017736736593230457, 0.03875091364390567], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 5, 0, 0.0, 142.4, 141, 145, 142.0, 145.0, 145.0, 145.0, 0.028476723126516387, 0.02116287724538962, 0.015990347458737227], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 18, 0, 0.0, 691.1666666666667, 138, 1402, 696.0, 1280.5000000000002, 1402.0, 1402.0, 0.0868357068426537, 39.07916329726033, 0.04731867618964918], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 232.1764705882353, 139, 1406, 141.0, 621.9999999999993, 1406.0, 1406.0, 0.0973119018180153, 5.175357522853987, 0.05671682880546779], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 18, 0, 0.0, 560.7222222222222, 140, 1245, 567.0, 1136.1000000000001, 1245.0, 1245.0, 0.08695316123048384, 12.795276556340816, 0.047467594851406704], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 256.47058823529414, 138, 1264, 142.0, 591.9999999999994, 1264.0, 1264.0, 0.09715618141916606, 1.705066426967127, 0.056720948515796454], "isController": false}, {"data": ["deleteBooks", 16, 3, 18.75, 508.93749999999994, 142, 1253, 474.5, 1077.3000000000002, 1253.0, 1253.0, 0.09065463981778418, 0.01832016067118429, 0.06129037141489229], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/9b67aba4-46fa-46a6-81f5-d38fd21c1fd3", 3, 0, 0.0, 655.3333333333333, 243, 1466, 257.0, 1466.0, 1466.0, 1466.0, 0.06436525134630651, 0.029123600055783218, 0.04127589360423952], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 14, 0, 0.0, 434.1428571428571, 283, 837, 293.0, 760.0, 837.0, 837.0, 0.0656395637782133, 0.10172850362893017, 0.14762491736447775], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 457.3333333333334, 173, 1385, 393.0, 824.4000000000001, 1333.3999999999992, 1385.0, 0.09769850242152717, 0.06001206838197323, 0.04417422521598347], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 18, 0, 0.0, 142.44444444444443, 140, 145, 142.5, 144.1, 145.0, 145.0, 0.08695274118516585, 0.06462015238467893, 0.04364620016521021], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 18, 0, 0.0, 275.44444444444446, 139, 572, 149.5, 447.8000000000002, 572.0, 572.0, 0.08683780145983992, 0.08844904972911431, 0.04587817440407559], "isController": false}, {"data": ["login", 21, 0, 0.0, 2078.1904761904757, 1344, 3541, 1775.0, 2917.4, 3480.399999999999, 3541.0, 0.09832427345385081, 28.142355807160346, 0.18717002110460298], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 162.11764705882354, 142, 434, 145.0, 205.9999999999998, 434.0, 434.0, 0.09577410831488273, 0.07753587479788845, 0.03404470256505597], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b197b745-adf3-402e-a15c-e24367751285", 3, 0, 0.0, 344.3333333333333, 241, 451, 341.0, 451.0, 451.0, 451.0, 0.03230391523452642, 0.03239855561119008, 0.020715726891932636], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 18, 0, 0.0, 859.4444444444445, 284, 1544, 850.0, 1424.3000000000002, 1544.0, 1544.0, 0.08677584353351235, 51.97428131975211, 0.18405969936991096], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6a785a6c-ca0b-488c-8395-2211d731ad3a", 3, 0, 0.0, 496.66666666666663, 255, 968, 267.0, 968.0, 968.0, 968.0, 0.03637201294843661, 0.030321850638328828, 0.023324500491022176], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/68f48db5-7b87-4a26-8136-4c2a47ee13c2", 3, 0, 0.0, 1056.6666666666667, 236, 2054, 880.0, 2054.0, 2054.0, 2054.0, 0.034027494215325985, 0.028367321837711536, 0.021821016798239643], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d81c9ac8-9beb-472f-90fe-650c8e4de262", 1, 0, 0.0, 447.0, 447, 447, 447.0, 447.0, 447.0, 447.0, 2.237136465324385, 0.4041701621923937, 1.5424007270693512], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 15, 0, 0.0, 545.8, 285, 1672, 558.0, 1349.8000000000002, 1672.0, 1672.0, 0.09743676354046224, 15.673306051716187, 0.21581355028711366], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 11, 6, 54.54545454545455, 673.2727272727273, 140, 1474, 150.0, 1460.4, 1474.0, 1474.0, 0.05684343251651043, 30.919436061473586, 0.07880566780698037], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8979009d-6059-4746-ace3-3cfbf29f9d61", 1, 0, 0.0, 466.0, 466, 466, 466.0, 466.0, 466.0, 466.0, 2.1459227467811157, 0.3876911212446352, 1.4795131437768239], "isController": false}, {"data": ["register", 23, 5, 21.73913043478261, 860.4782608695654, 165, 1857, 757.0, 1506.4, 1790.799999999999, 1857.0, 0.09255384219167498, 0.029300333193831893, 0.04175769052007211], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 475.7647058823529, 284, 1549, 288.0, 990.5999999999995, 1549.0, 1549.0, 0.09707573620525238, 6.973147316712444, 0.21686456257387748], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 14, 0, 0.0, 144.07142857142858, 142, 146, 145.0, 145.5, 146.0, 146.0, 0.09207255317189947, 0.07148210915201178, 0.03272891538532363], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 19, 0, 0.0, 530.0, 283, 1692, 288.0, 1548.0, 1692.0, 1692.0, 0.117551707283875, 14.96644821963299, 0.2612105757094864], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/21a58260-13af-49df-b753-e73ad8cb3d05", 3, 0, 0.0, 381.3333333333333, 266, 558, 320.0, 558.0, 558.0, 558.0, 0.05726611563937618, 0.036816594527268216, 0.03672338795884475], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 10, 0, 0.0, 143.0, 140, 148, 143.0, 147.8, 148.0, 148.0, 0.052748736667756806, 0.039200965433752864, 0.026477393210182616], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 10, 0, 0.0, 141.6, 138, 146, 141.5, 145.9, 146.0, 146.0, 0.052750406178127575, 0.014114854778131791, 0.03008421602346338], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 10, 0, 0.0, 170.1, 140, 417, 142.0, 390.2000000000001, 417.0, 417.0, 0.05267316302343956, 0.014197063471161444, 0.03096605873057677], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f7afaf91-e389-4c8f-a361-eaf73aa75034", 1, 0, 0.0, 579.0, 579, 579, 579.0, 579.0, 579.0, 579.0, 1.7271157167530224, 0.31202774179620035, 1.1907653281519863], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e1b61199-913d-49df-9cd6-f5b774afb591", 3, 0, 0.0, 388.0, 319, 477, 368.0, 477.0, 477.0, 477.0, 0.04153801420600086, 0.026704940773714745, 0.026637333328718], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 10, 0, 0.0, 197.90000000000003, 140, 420, 143.0, 419.6, 420.0, 420.0, 0.05267233069796105, 0.014196839133434815, 0.031017007237178238], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, 100.0, 143.66666666666666, 142, 145, 144.0, 145.0, 145.0, 145.0, 0.02983768300445576, 0.008799785417329727, 0.01844458334162158], "isController": false}, {"data": ["https://demoqa.com/books", 53, 0, 0.0, 1477.2264150943395, 1108, 5814, 1273.0, 1975.2, 2026.8999999999996, 5814.0, 0.24859986678799595, 297.41186797588114, 0.4908876275833279], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3cf1b25e-46f2-4137-830c-7072edb31505", 3, 0, 0.0, 374.0, 234, 482, 406.0, 482.0, 482.0, 482.0, 0.02753051298522529, 0.027817289162154722, 0.017654658392218043], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 5, 21.73913043478261, 860.4782608695654, 165, 1857, 757.0, 1506.4, 1790.799999999999, 1857.0, 0.09437291251220693, 0.02987620735780464, 0.04257840388734336], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 7, 0, 0.0, 181.0, 138, 418, 142.0, 418.0, 418.0, 418.0, 0.042506163393692085, 0.01145673935220607, 0.025030484889058915], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 7, 0, 0.0, 181.85714285714286, 140, 421, 143.0, 421.0, 421.0, 421.0, 0.042504614786748274, 0.011456321954240747, 0.02498806455236569], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 14, 0, 0.0, 361.7857142857143, 139, 1405, 143.0, 1396.5, 1405.0, 1405.0, 0.09004778964836338, 11.595826224649938, 0.051832753918686844], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 14, 0, 0.0, 272.78571428571433, 141, 1126, 142.0, 914.5, 1126.0, 1126.0, 0.09004431466628934, 3.803090972092694, 0.05191868757195505], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/32acc53f-2879-493f-b985-434a367388fe", 3, 0, 0.0, 431.6666666666667, 256, 523, 516.0, 523.0, 523.0, 523.0, 0.027125509733537077, 0.02234852380715571, 0.017394939510113294], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 7, 0, 0.0, 220.7142857142857, 139, 424, 142.0, 424.0, 424.0, 424.0, 0.04250513097652502, 0.011373443249577984, 0.024241207510049427], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 14, 0, 0.0, 162.6428571428571, 140, 427, 142.5, 286.0, 427.0, 427.0, 0.09004721046605862, 0.06691985074674865, 0.04519947869097084], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 7, 0, 0.0, 145.14285714285717, 139, 166, 142.0, 166.0, 166.0, 166.0, 0.042504098609508774, 0.031587518595543145, 0.021335065122351084], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 14, 0, 0.0, 162.0, 138, 422, 141.5, 288.0, 422.0, 422.0, 0.09004663129120437, 0.043415340086830685, 0.05027436082971539], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 7, 0, 0.0, 146.14285714285714, 144, 150, 146.0, 150.0, 150.0, 150.0, 0.03971203104346198, 0.03125771193459996, 0.014116386034980626], "isController": false}, {"data": ["deleteAccount", 16, 3, 18.75, 616.9375, 142, 2054, 485.0, 1642.4000000000005, 2054.0, 2054.0, 0.09125388541934011, 0.01797340626514957, 0.06209653128297259], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1034.428571428571, 818, 1791, 909.0, 1281.6, 1740.1999999999994, 1791.0, 0.09935654806964421, 0.051424775856358816, 0.045700130996877364], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a4453d6a-1b43-44c4-9430-821a2536d31a", 1, 0, 0.0, 327.0, 327, 327, 327.0, 327.0, 327.0, 327.0, 3.058103975535168, 0.9765625, 1.8247085244648318], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 7, 0, 0.0, 368.1428571428571, 282, 590, 286.0, 590.0, 590.0, 590.0, 0.042466966766565147, 0.06581550415872939, 0.09550920357753862], "isController": false}, {"data": ["addBook", 61, 14, 22.950819672131146, 1300.9344262295083, 718, 2608, 1100.0, 2143.0, 2351.4, 2608.0, 0.28212789181089104, 89.64122802668884, 1.0243034678605456], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/da66ed4f-b510-4625-b22b-911c693db90b", 3, 0, 0.0, 360.0, 249, 556, 275.0, 556.0, 556.0, 556.0, 0.040041643309041405, 0.02600360625050052, 0.02567774652305064], "isController": false}, {"data": ["https://demoqa.com/books-0", 53, 0, 0.0, 249.43396226415092, 141, 572, 144.0, 564.0, 567.6, 572.0, 0.2500483584089376, 0.18582695385664208, 0.12087298575432041], "isController": false}, {"data": ["https://demoqa.com/books-3", 53, 0, 0.0, 830.1509433962265, 686, 1251, 759.0, 1119.4, 1132.8, 1251.0, 0.24992337255086883, 73.48576976693467, 0.12569388365595455], "isController": false}, {"data": ["https://demoqa.com/books-1", 53, 0, 0.0, 239.52830188679243, 139, 572, 144.0, 426.0, 469.9999999999996, 572.0, 0.2502502502502503, 0.44282563813813813, 0.12170373498498498], "isController": false}, {"data": ["https://demoqa.com/books-2", 53, 0, 0.0, 1222.433962264151, 965, 5671, 1001.0, 1412.2, 1546.9, 5671.0, 0.24929562227479904, 224.3166391378252, 0.125134716649655], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 19, 0, 0.0, 173.73684210526315, 142, 428, 144.0, 421.0, 428.0, 428.0, 0.11479252761062375, 0.08575808947473357, 0.04080515629908891], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9b67aba4-46fa-46a6-81f5-d38fd21c1fd3", 1, 0, 0.0, 240.0, 240, 240, 240.0, 240.0, 240.0, 240.0, 4.166666666666667, 0.7527669270833334, 2.872721354166667], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 14, 8.0, 210.12000000000012, 140, 1602, 146.0, 336.6, 429.4, 1136.8800000000056, 0.7288174416425462, 1.5356045215313494, 0.3523173466359869], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 10, 0, 0.0, 145.0, 142, 150, 144.0, 149.9, 150.0, 150.0, 0.056261322591171475, 0.04356955938945213, 0.019999142014830485], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 15, 0, 0.0, 169.06666666666666, 141, 429, 144.0, 317.4000000000001, 429.0, 429.0, 0.10099037898322887, 0.08195605950689765, 0.03589892377919464], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d81c9ac8-9beb-472f-90fe-650c8e4de262", 3, 0, 0.0, 338.0, 245, 483, 286.0, 483.0, 483.0, 483.0, 0.0446907400786557, 0.028731839731557622, 0.028659100896794184], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b197b745-adf3-402e-a15c-e24367751285", 1, 0, 0.0, 687.0, 687, 687, 687.0, 687.0, 687.0, 687.0, 1.455604075691412, 0.262975345705968, 1.0035707787481805], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 10, 0, 0.0, 342.2, 285, 560, 288.5, 559.7, 560.0, 560.0, 0.052632132969820736, 0.08156952638975147, 0.11837090061474331], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1f69bfee-8c97-4591-a553-2a2b894fa369", 1, 0, 0.0, 414.0, 414, 414, 414.0, 414.0, 414.0, 414.0, 2.4154589371980677, 0.7713428442028986, 1.4412552838164252], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 14, 0, 0.0, 546.0000000000001, 283, 1548, 289.0, 1539.5, 1548.0, 1548.0, 0.08996215163763245, 15.494650264103173, 0.1990387503935844], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4547a30f-9e11-4bc2-baa7-45733a10a293", 3, 0, 0.0, 358.6666666666667, 241, 487, 348.0, 487.0, 487.0, 487.0, 0.045030846129598776, 0.028012352523978927, 0.02887720275888984], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 14, 0, 0.0, 164.42857142857142, 143, 419, 144.5, 283.5, 419.0, 419.0, 0.06985609644133087, 0.0579177987096581, 0.024831659281879328], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 18, 0, 0.0, 175.66666666666663, 143, 427, 144.0, 425.2, 427.0, 427.0, 0.0862089609425513, 0.06692980854426592, 0.030644591585047537], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8979009d-6059-4746-ace3-3cfbf29f9d61", 3, 0, 0.0, 392.6666666666667, 238, 495, 445.0, 495.0, 495.0, 495.0, 0.024168405449169816, 0.028566237039692577, 0.015498619379838716], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/69b1c0c4-74d7-4d9a-9791-c5de34ffa417", 1, 0, 0.0, 243.0, 243, 243, 243.0, 243.0, 243.0, 243.0, 4.11522633744856, 1.3141396604938271, 2.455471965020576], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=21a58260-13af-49df-b753-e73ad8cb3d05", 1, 0, 0.0, 1253.0, 1253, 1253, 1253.0, 1253.0, 1253.0, 1253.0, 0.7980845969672786, 0.14418520550678374, 0.5502419193934558], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=68f48db5-7b87-4a26-8136-4c2a47ee13c2", 1, 0, 0.0, 444.0, 444, 444, 444.0, 444.0, 444.0, 444.0, 2.2522522522522523, 0.4069010416666667, 1.5528223536036037], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6a785a6c-ca0b-488c-8395-2211d731ad3a", 1, 0, 0.0, 485.0, 485, 485, 485.0, 485.0, 485.0, 485.0, 2.061855670103093, 0.3725032216494846, 1.4215528350515465], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 19, 0, 0.0, 172.05263157894734, 141, 430, 142.0, 420.0, 430.0, 430.0, 0.11786088693419021, 0.08758997554386597, 0.05916064051188844], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 19, 0, 0.0, 216.47368421052627, 139, 433, 142.0, 424.0, 433.0, 433.0, 0.11765725821433437, 0.05008415977236417, 0.0660612607284842], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 19, 0, 0.0, 310.8947368421053, 140, 1405, 141.0, 1261.0, 1405.0, 1405.0, 0.1178382267207482, 11.189580290471229, 0.06821001795482455], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 19, 0, 0.0, 245.0, 139, 978, 142.0, 705.0, 978.0, 978.0, 0.11783238033811691, 3.6754303207521426, 0.06832170449189437], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 5, 16.129032258064516, 0.38639876352395675], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 3, 9.67741935483871, 0.23183925811437403], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 3, 9.67741935483871, 0.23183925811437403], "isController": false}, {"data": ["401/Unauthorized", 20, 64.51612903225806, 1.545595054095827], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1294, 31, "401/Unauthorized", 20, "406/Not Acceptable", 5, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 11, 6, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 5, "406/Not Acceptable", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 14, "401/Unauthorized", 14, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
