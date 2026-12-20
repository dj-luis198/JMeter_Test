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

    var data = {"OkPercent": 97.8988326848249, "KoPercent": 2.1011673151750974};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7717607973421927, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.1320754716981132, 500, 1500, "see books"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/33eabb3a-dbb0-45d0-9b28-ff50d03cdab2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/61241f7a-86ea-4ed5-9d1f-979a1b257ea6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=053e17e4-a67a-475b-b0d4-9b86c15dae0f"], "isController": false}, {"data": [0.5, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.7333333333333333, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.5666666666666667, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=bdcc0ee0-3b48-412f-91e9-43a9a824e5a7"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8c9135e0-6df2-4956-b82f-d2e900f29461"], "isController": false}, {"data": [0.10416666666666667, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d12a4765-f0b5-4d16-b275-97298452480b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/68be2d3f-814e-4f54-a4fd-033871d1311f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=dfdfe099-3abd-4399-b82e-4e664be8cf56"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c6bbc6f4-e60a-4b55-b9f4-d0881586e86c"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9740bc29-5172-4301-bb69-1de7ddc155b7"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.23076923076923078, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/6b7333f1-625b-45cf-a260-cfe5ce1f3111"], "isController": false}, {"data": [0.36, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=916268a9-0fe4-4110-a0e6-185015c1b27e"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=61241f7a-86ea-4ed5-9d1f-979a1b257ea6"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.4339622641509434, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.36, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [0.5, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.4375, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/2a3f7781-a026-4423-a6c2-0d889c8087cf"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/053e17e4-a67a-475b-b0d4-9b86c15dae0f"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/bdcc0ee0-3b48-412f-91e9-43a9a824e5a7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fa8e9579-8a3e-4b9f-b091-458dad29c7ca"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=33eabb3a-dbb0-45d0-9b28-ff50d03cdab2"], "isController": false}, {"data": [0.3448275862068966, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.4811320754716981, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9467455621301775, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9740bc29-5172-4301-bb69-1de7ddc155b7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2a3f7781-a026-4423-a6c2-0d889c8087cf"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/342144e1-0b78-46f9-9a9c-0011e8ea2a68"], "isController": false}, {"data": [0.9230769230769231, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/04f50701-9c44-4ea7-aa65-090f86cdc3c9"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/c6bbc6f4-e60a-4b55-b9f4-d0881586e86c"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/dfdfe099-3abd-4399-b82e-4e664be8cf56"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=68be2d3f-814e-4f54-a4fd-033871d1311f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ddbdd3c2-5110-434c-a2d5-cca052a627c9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/916268a9-0fe4-4110-a0e6-185015c1b27e"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6b7333f1-625b-45cf-a260-cfe5ce1f3111"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8c9135e0-6df2-4956-b82f-d2e900f29461"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1285, 27, 2.1011673151750974, 372.26459143968856, 108, 2183, 123.0, 960.6000000000004, 1135.4, 1666.0, 5.01953125, 713.572135925293, 3.657257080078125], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 53, 0, 0.0, 1750.452830188679, 1327, 2445, 1773.0, 2077.6, 2301.2999999999997, 2445.0, 0.24163619619035462, 290.77060949453585, 1.188123288885191], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/33eabb3a-dbb0-45d0-9b28-ff50d03cdab2", 3, 0, 0.0, 322.0, 209, 529, 228.0, 529.0, 529.0, 529.0, 0.031403747513869984, 0.02618001216895216, 0.02013847089919397], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/61241f7a-86ea-4ed5-9d1f-979a1b257ea6", 3, 0, 0.0, 444.0, 212, 877, 243.0, 877.0, 877.0, 877.0, 0.03640246566034073, 0.029991744982526814, 0.02334402908557006], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=053e17e4-a67a-475b-b0d4-9b86c15dae0f", 1, 0, 0.0, 418.0, 418, 418, 418.0, 418.0, 418.0, 418.0, 2.3923444976076556, 0.4322106758373206, 1.6494093899521531], "isController": false}, {"data": ["deleteBook", 15, 3, 20.0, 550.5333333333333, 112, 1255, 536.0, 1121.8000000000002, 1255.0, 1255.0, 0.07972277732896807, 0.016224830854840767, 0.053423603323376846], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 3, 20.0, 550.5333333333333, 112, 1255, 536.0, 1121.8000000000002, 1255.0, 1255.0, 0.07867614277097375, 0.016011824368623955, 0.05272223551703339], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 15, 0, 0.0, 173.13333333333335, 110, 342, 114.0, 341.4, 342.0, 342.0, 0.0778424158134273, 0.02862330498139566, 0.04395866632588987], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 15, 0, 0.0, 173.46666666666667, 111, 344, 115.0, 339.8, 344.0, 344.0, 0.0778407999958485, 0.05784848515316475, 0.03907243281041614], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 15, 0, 0.0, 278.1333333333334, 109, 1245, 115.0, 706.2000000000003, 1245.0, 1245.0, 0.0778416078962527, 1.5454498498954328, 0.04539240116710517], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 15, 0, 0.0, 233.93333333333334, 111, 796, 115.0, 524.2000000000002, 796.0, 796.0, 0.07784281977830365, 4.689122738990431, 0.045317089482916094], "isController": false}, {"data": ["goToProfile", 15, 3, 20.0, 329.20000000000005, 109, 1923, 217.0, 970.2000000000006, 1923.0, 1923.0, 0.07902972571416529, 0.1382814393420512, 0.05107604734144003], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 18, 0, 0.0, 125.83333333333331, 110, 330, 114.0, 142.8000000000003, 330.0, 330.0, 0.10778959471112388, 0.08010535310074735, 0.05410532390773211], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 18, 0, 0.0, 125.72222222222221, 109, 340, 113.5, 139.30000000000032, 340.0, 340.0, 0.10778894923739318, 0.03783607321863791, 0.060970463582305845], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 819.0, 641, 966, 874.0, 966.0, 966.0, 966.0, 0.07670644443713906, 22.554241558181836, 0.04374664409305587], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 1075.5714285714287, 754, 1407, 1158.0, 1407.0, 1407.0, 1407.0, 0.07612501903125475, 68.49742593783306, 0.04334070907736477], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 272.2857142857143, 111, 346, 333.0, 346.0, 346.0, 346.0, 0.07697467533181583, 0.13620909345825225, 0.042621719641737874], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 16, 0, 0.0, 114.5625, 110, 122, 113.5, 119.9, 122.0, 122.0, 0.07536646945773826, 0.056009651618494936, 0.03783043486452877], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 16, 0, 0.0, 126.56250000000001, 109, 334, 113.0, 182.10000000000014, 334.0, 334.0, 0.0753693096171239, 0.02016717854989448, 0.042984059391015975], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 16, 0, 0.0, 128.25, 110, 353, 113.0, 187.10000000000016, 353.0, 353.0, 0.07537072977709107, 0.020314767010231577, 0.04430974543536018], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 16, 0, 0.0, 112.50000000000003, 109, 115, 112.0, 115.0, 115.0, 115.0, 0.07537072977709107, 0.020314767010231577, 0.04438334966365812], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 112.14285714285715, 109, 117, 112.0, 117.0, 117.0, 117.0, 0.07716304551517356, 0.05734480237992879, 0.04332885856564922], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 19, 0, 0.0, 548.7368421052632, 109, 1126, 762.0, 1110.0, 1126.0, 1126.0, 0.11663454101238781, 55.250662112036686, 0.06329294222907024], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 18, 0, 0.0, 162.94444444444443, 109, 787, 113.5, 379.30000000000064, 787.0, 787.0, 0.10779088568177736, 5.415796089960477, 0.06285462452841487], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 19, 0, 0.0, 502.3684210526317, 110, 1003, 567.0, 1001.0, 1003.0, 1003.0, 0.11679657724556787, 18.089686324350243, 0.06349493202746564], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 18, 0, 0.0, 200.33333333333331, 108, 797, 113.5, 390.2000000000006, 797.0, 797.0, 0.10778894923739318, 1.788190129975508, 0.06295875800183241], "isController": false}, {"data": ["deleteBooks", 15, 3, 20.0, 550.0000000000001, 114, 1503, 476.0, 1317.6000000000001, 1503.0, 1503.0, 0.07885730507788473, 0.016048693728741383, 0.053244082744970216], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 16, 0, 0.0, 258.375, 225, 466, 229.5, 455.5, 466.0, 466.0, 0.07532602043218305, 0.11674061955651806, 0.16940998540558355], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=bdcc0ee0-3b48-412f-91e9-43a9a824e5a7", 1, 0, 0.0, 966.0, 966, 966, 966.0, 966.0, 966.0, 966.0, 1.0351966873706004, 0.18702283902691513, 0.7137195910973085], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 24, 0, 0.0, 554.875, 127, 2124, 485.0, 810.0, 1813.0, 2124.0, 0.10287933539949333, 0.06319443551394659, 0.046516730751919345], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 19, 0, 0.0, 114.36842105263158, 111, 119, 115.0, 117.0, 119.0, 119.0, 0.11679657724556787, 0.0867990188319113, 0.058626406937716695], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 19, 0, 0.0, 220.5263157894737, 109, 349, 118.0, 345.0, 349.0, 349.0, 0.1166338250369852, 0.12340789073866043, 0.061362244710042174], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8c9135e0-6df2-4956-b82f-d2e900f29461", 1, 0, 0.0, 1194.0, 1194, 1194, 1194.0, 1194.0, 1194.0, 1194.0, 0.8375209380234506, 0.1513099350921273, 0.5774314279731994], "isController": false}, {"data": ["login", 24, 0, 0.0, 2268.7500000000005, 1174, 3644, 2168.0, 3278.0, 3557.75, 3644.0, 0.10599629896256123, 37.12973667510589, 0.21119037984215383], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 18, 0, 0.0, 145.11111111111111, 112, 343, 118.0, 330.40000000000003, 343.0, 343.0, 0.09997722740931232, 0.08093859523664054, 0.03553878005565399], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d12a4765-f0b5-4d16-b275-97298452480b", 1, 0, 0.0, 204.0, 204, 204, 204.0, 204.0, 204.0, 204.0, 4.901960784313726, 1.5653722426470589, 2.924900428921569], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/68be2d3f-814e-4f54-a4fd-033871d1311f", 3, 0, 0.0, 339.6666666666667, 217, 447, 355.0, 447.0, 447.0, 447.0, 0.05319431884674717, 0.03419882152419455, 0.034112242229196586], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=dfdfe099-3abd-4399-b82e-4e664be8cf56", 1, 0, 0.0, 271.0, 271, 271, 271.0, 271.0, 271.0, 271.0, 3.6900369003690034, 0.6666570571955719, 2.5441074723247232], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c6bbc6f4-e60a-4b55-b9f4-d0881586e86c", 1, 0, 0.0, 534.0, 534, 534, 534.0, 534.0, 534.0, 534.0, 1.8726591760299625, 0.33832221441947563, 1.2911107209737827], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 19, 0, 0.0, 694.9473684210526, 226, 1243, 998.0, 1223.0, 1243.0, 1243.0, 0.1165529763949551, 73.47392160700484, 0.24643502209905777], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9740bc29-5172-4301-bb69-1de7ddc155b7", 1, 0, 0.0, 423.0, 423, 423, 423.0, 423.0, 423.0, 423.0, 2.3640661938534278, 0.4271018026004728, 1.6299128250591017], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 15, 0, 0.0, 499.80000000000007, 225, 1361, 452.0, 956.0000000000002, 1361.0, 1361.0, 0.07779437391087876, 6.317136139506058, 0.1736344089053813], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 13, 6, 46.15384615384615, 704.3846153846154, 109, 1522, 927.0, 1498.4, 1522.0, 1522.0, 0.14115092290988057, 90.94504953854506, 0.21454685803474485], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6b7333f1-625b-45cf-a260-cfe5ce1f3111", 3, 0, 0.0, 764.3333333333334, 239, 1122, 932.0, 1122.0, 1122.0, 1122.0, 0.024122736483226655, 0.02419340856276736, 0.015469332966131677], "isController": false}, {"data": ["register", 25, 8, 32.0, 717.8000000000001, 247, 1666, 656.0, 1207.2, 1539.6999999999998, 1666.0, 0.1032788984685805, 0.03232306775508855, 0.04659653427000409], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=916268a9-0fe4-4110-a0e6-185015c1b27e", 1, 0, 0.0, 436.0, 436, 436, 436.0, 436.0, 436.0, 436.0, 2.293577981651376, 0.4143671158256881, 1.581314506880734], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 18, 0, 0.0, 328.72222222222223, 226, 915, 230.0, 690.0000000000003, 915.0, 915.0, 0.10771606046461527, 7.316878723310354, 0.2407248243629792], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 13, 0, 0.0, 116.15384615384615, 112, 123, 116.0, 121.8, 123.0, 123.0, 0.08205050524176498, 0.06370131998750309, 0.029166390535158643], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=61241f7a-86ea-4ed5-9d1f-979a1b257ea6", 1, 0, 0.0, 609.0, 609, 609, 609.0, 609.0, 609.0, 609.0, 1.6420361247947455, 0.29665691707717573, 1.1321069376026274], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 16, 0, 0.0, 467.3125, 225, 1381, 235.5, 1258.5000000000002, 1381.0, 1381.0, 0.13365856918501687, 30.14995179676797, 0.2941891675994921], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 7, 0, 0.0, 147.57142857142856, 113, 340, 116.0, 340.0, 340.0, 340.0, 0.03526483894044272, 0.026207560970387612, 0.017701296108776916], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 7, 0, 0.0, 142.85714285714286, 110, 328, 111.0, 328.0, 328.0, 328.0, 0.035265904923120324, 0.009436384715756807, 0.020112586401467063], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 7, 0, 0.0, 113.14285714285715, 111, 115, 113.0, 115.0, 115.0, 115.0, 0.03526537192372604, 0.009505119776316783, 0.020732181541096753], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 7, 0, 0.0, 208.14285714285714, 109, 350, 115.0, 350.0, 350.0, 350.0, 0.03522650643638596, 0.009494644312932154, 0.02074373377064525], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, 100.0, 115.66666666666667, 114, 118, 115.0, 118.0, 118.0, 118.0, 0.05073223526228565, 0.014962045946494402, 0.03136084464944026], "isController": false}, {"data": ["https://demoqa.com/books", 53, 0, 0.0, 1173.7924528301892, 870, 1980, 1017.0, 1602.2, 1835.2999999999997, 1980.0, 0.23962491918310508, 286.6747104438034, 0.47316561190257667], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 8, 32.0, 717.8000000000001, 247, 1666, 656.0, 1207.2, 1539.6999999999998, 1666.0, 0.10034357640561281, 0.03140440367819414, 0.04527219951112609], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 7, 0, 0.0, 239.57142857142858, 110, 339, 329.0, 339.0, 339.0, 339.0, 0.04270011102028865, 0.011509014298437176, 0.025144694282455134], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 7, 0, 0.0, 175.99999999999997, 112, 334, 114.0, 334.0, 334.0, 334.0, 0.04270011102028865, 0.011509014298437176, 0.025102994955286884], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 13, 0, 0.0, 232.6153846153846, 110, 989, 111.0, 732.9999999999998, 989.0, 989.0, 0.07967687960823491, 5.534700095075969, 0.046314580409294], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 13, 0, 0.0, 181.84615384615384, 109, 1020, 112.0, 657.9999999999997, 1020.0, 1020.0, 0.07967492630069317, 1.8219055675919171, 0.046391252535807746], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 7, 0, 0.0, 177.42857142857142, 109, 350, 113.0, 350.0, 350.0, 350.0, 0.04270011102028865, 0.011425615644100676, 0.024352407066258373], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 13, 0, 0.0, 130.30769230769235, 111, 333, 114.0, 246.19999999999993, 333.0, 333.0, 0.07967492630069317, 0.05921154190901123, 0.03999307824077762], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 7, 0, 0.0, 239.7142857142857, 113, 339, 327.0, 339.0, 339.0, 339.0, 0.042643923240938165, 0.03169143123667377, 0.02140525053304904], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 13, 0, 0.0, 232.15384615384616, 110, 350, 327.0, 345.2, 350.0, 350.0, 0.0795695897269539, 0.03048414269887807, 0.04486548531328996], "isController": false}, {"data": ["deleteAccount", 15, 3, 20.0, 728.0666666666666, 110, 2183, 499.0, 1902.8000000000002, 2183.0, 2183.0, 0.07966434754899357, 0.01577727508099209, 0.05420909899622922], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 7, 0, 0.0, 116.0, 114, 119, 116.0, 119.0, 119.0, 119.0, 0.042418843662321765, 0.0333882695232728, 0.015078573333090942], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 24, 0, 0.0, 1071.8333333333333, 799, 2025, 941.5, 1683.0, 1967.75, 2025.0, 0.1045118642739256, 0.05409305475115289, 0.04807137507130757], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 7, 0, 0.0, 483.28571428571433, 225, 690, 662.0, 690.0, 690.0, 690.0, 0.04261406873040514, 0.06604348347182906, 0.09584003934191704], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2a3f7781-a026-4423-a6c2-0d889c8087cf", 3, 0, 0.0, 1105.6666666666667, 216, 1923, 1178.0, 1923.0, 1923.0, 1923.0, 0.08470030209774415, 0.038324680962195434, 0.05431627445721224], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/053e17e4-a67a-475b-b0d4-9b86c15dae0f", 3, 0, 0.0, 525.0, 210, 923, 442.0, 923.0, 923.0, 923.0, 0.025121420197621838, 0.02519501810835706, 0.016109764905375985], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/bdcc0ee0-3b48-412f-91e9-43a9a824e5a7", 3, 0, 0.0, 377.66666666666663, 209, 708, 216.0, 708.0, 708.0, 708.0, 0.033742365789740075, 0.02812962200114724, 0.02163817077011326], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fa8e9579-8a3e-4b9f-b091-458dad29c7ca", 1, 0, 0.0, 211.0, 211, 211, 211.0, 211.0, 211.0, 211.0, 4.739336492890995, 1.5134404620853081, 2.827865817535545], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=33eabb3a-dbb0-45d0-9b28-ff50d03cdab2", 1, 0, 0.0, 1503.0, 1503, 1503, 1503.0, 1503.0, 1503.0, 1503.0, 0.6653359946773121, 0.12020230372588157, 0.4587179807052562], "isController": false}, {"data": ["addBook", 58, 7, 12.068965517241379, 1081.9827586206893, 572, 2482, 909.0, 1774.4, 1850.0, 2482.0, 0.26699073818335817, 89.20066968498546, 0.9689562848699111], "isController": true}, {"data": ["https://demoqa.com/books-0", 53, 0, 0.0, 218.2641509433963, 109, 464, 117.0, 449.4, 457.6, 464.0, 0.24049041895246004, 0.17872383674103717, 0.11625269275533956], "isController": false}, {"data": ["https://demoqa.com/books-3", 53, 0, 0.0, 747.5094339622642, 539, 1189, 677.0, 983.4, 1046.0999999999997, 1189.0, 0.2403017827671884, 70.65670290368432, 0.12085490051279493], "isController": false}, {"data": ["https://demoqa.com/books-1", 53, 0, 0.0, 167.16981132075475, 110, 449, 115.0, 341.2, 346.5, 449.0, 0.24090033089705828, 0.42628066365768513, 0.11715660623704592], "isController": false}, {"data": ["https://demoqa.com/books-2", 53, 0, 0.0, 935.7735849056603, 752, 1772, 879.0, 1149.8, 1451.2999999999993, 1772.0, 0.2401569629659838, 216.0936574277037, 0.12054753805128485], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 16, 0, 0.0, 116.93750000000001, 113, 129, 116.0, 122.0, 129.0, 129.0, 0.1304791029561672, 0.09747706422018348, 0.046381243628950054], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 169, 7, 4.1420118343195265, 175.34911242603553, 110, 1164, 118.0, 253.0, 329.5, 1131.1000000000006, 0.7064301867232925, 1.5536557435595721, 0.34039733040450443], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 7, 0, 0.0, 147.14285714285714, 113, 326, 116.0, 326.0, 326.0, 326.0, 0.0344654410099359, 0.02669052218835856, 0.01225138723400065], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9740bc29-5172-4301-bb69-1de7ddc155b7", 3, 0, 0.0, 312.3333333333333, 216, 447, 274.0, 447.0, 447.0, 447.0, 0.03118276216907294, 0.025995785779621028, 0.019996758292016175], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 15, 0, 0.0, 131.26666666666668, 115, 335, 116.0, 206.60000000000008, 335.0, 335.0, 0.08067378747297428, 0.06546866932621252, 0.028677010390783828], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 7, 0, 0.0, 357.85714285714283, 227, 669, 233.0, 669.0, 669.0, 669.0, 0.035205777771071915, 0.054562079416690556, 0.07917861934255725], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2a3f7781-a026-4423-a6c2-0d889c8087cf", 1, 0, 0.0, 476.0, 476, 476, 476.0, 476.0, 476.0, 476.0, 2.100840336134454, 0.37954634978991597, 1.4484309348739497], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/342144e1-0b78-46f9-9a9c-0011e8ea2a68", 1, 0, 0.0, 237.0, 237, 237, 237.0, 237.0, 237.0, 237.0, 4.219409282700422, 1.3474090189873418, 2.517635812236287], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 13, 0, 0.0, 417.9230769230769, 227, 1134, 446.0, 949.1999999999998, 1134.0, 1134.0, 0.07951362129497107, 7.431130882478867, 0.17726305131992612], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/04f50701-9c44-4ea7-aa65-090f86cdc3c9", 1, 0, 0.0, 221.0, 221, 221, 221.0, 221.0, 221.0, 221.0, 4.524886877828055, 1.4449589932126696, 2.699908088235294], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c6bbc6f4-e60a-4b55-b9f4-d0881586e86c", 3, 0, 0.0, 1356.3333333333333, 220, 2183, 1666.0, 2183.0, 2183.0, 2183.0, 0.01958352372870292, 0.02699746842156799, 0.012558444578627847], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/dfdfe099-3abd-4399-b82e-4e664be8cf56", 3, 0, 0.0, 757.0, 220, 1716, 335.0, 1716.0, 1716.0, 1716.0, 0.14352006888963306, 0.06662096947806535, 0.09203598167727121], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=68be2d3f-814e-4f54-a4fd-033871d1311f", 1, 0, 0.0, 482.0, 482, 482, 482.0, 482.0, 482.0, 482.0, 2.074688796680498, 0.3748217064315353, 1.4304006742738589], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ddbdd3c2-5110-434c-a2d5-cca052a627c9", 1, 0, 0.0, 210.0, 210, 210, 210.0, 210.0, 210.0, 210.0, 4.761904761904763, 1.5206473214285714, 2.8413318452380953], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 16, 0, 0.0, 131.5625, 113, 336, 116.0, 196.70000000000016, 336.0, 336.0, 0.0779958954660011, 0.06466651879944818, 0.027725103466430076], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 19, 0, 0.0, 117.10526315789473, 114, 132, 117.0, 119.0, 132.0, 132.0, 0.12010948928180847, 0.09324906638577904, 0.04269517001814286], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/916268a9-0fe4-4110-a0e6-185015c1b27e", 3, 0, 0.0, 307.6666666666667, 231, 435, 257.0, 435.0, 435.0, 435.0, 0.028813738390464572, 0.024020828130852788, 0.01847756010065599], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6b7333f1-625b-45cf-a260-cfe5ce1f3111", 1, 0, 0.0, 591.0, 591, 591, 591.0, 591.0, 591.0, 591.0, 1.6920473773265652, 0.30569215313028764, 1.1665873519458545], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8c9135e0-6df2-4956-b82f-d2e900f29461", 3, 0, 0.0, 397.6666666666667, 334, 499, 360.0, 499.0, 499.0, 499.0, 0.020131796158853292, 0.02775330622810667, 0.012910038552389645], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 16, 0, 0.0, 141.625, 111, 342, 114.0, 330.1, 342.0, 342.0, 0.13378485722647268, 0.09942409799740792, 0.0671537271625068], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 16, 0, 0.0, 183.12500000000003, 109, 342, 114.5, 341.3, 342.0, 342.0, 0.1337915694587295, 0.07347757214292285, 0.07419617920544531], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 16, 0, 0.0, 294.5, 110, 1038, 115.0, 864.4000000000002, 1038.0, 1038.0, 0.1337915694587295, 22.601653828424855, 0.07649898820125597], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 16, 0, 0.0, 272.75, 109, 910, 114.5, 897.4, 910.0, 910.0, 0.1337960446544299, 7.405640470167664, 0.07663220721662416], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 29.62962962962963, 0.622568093385214], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 3, 11.11111111111111, 0.23346303501945526], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 3, 11.11111111111111, 0.23346303501945526], "isController": false}, {"data": ["401/Unauthorized", 13, 48.148148148148145, 1.0116731517509727], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1285, 27, "401/Unauthorized", 13, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 13, 6, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 169, 7, "401/Unauthorized", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
