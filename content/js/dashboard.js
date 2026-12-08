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

    var data = {"OkPercent": 97.87717968157695, "KoPercent": 2.122820318423048};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8146830530401035, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.44339622641509435, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/27f0280d-93a4-45c0-bcde-190eb7529590"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6e14319a-4c9b-4079-8831-c996b8806352"], "isController": false}, {"data": [0.625, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.625, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/972134dc-0519-40c0-9c55-c63b0231226e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.84375, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4b603258-9319-41f6-8530-84518d0e2012"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9761904761904762, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d3e9c17f-62fb-4cf7-943f-5ab3c8c10356"], "isController": false}, {"data": [0.7666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.71875, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c7647d7f-bb89-46b0-9787-d394bbd7e1ad"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d3e9c17f-62fb-4cf7-943f-5ab3c8c10356"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e895027c-2081-4891-bc48-cc4b630d5fa3"], "isController": false}, {"data": [0.7727272727272727, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.09090909090909091, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/22599ded-d2bc-4674-8865-59a834deae40"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8e934129-bcf8-4d27-83ff-870daaed0439"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/12ea1aba-c962-468f-b922-dd85e3bba0f3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b4a557ac-f8ab-411b-8fa5-5aa2ed631719"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8a61f12b-9edd-4235-a78e-f28ede5cdcca"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/b0961f71-4669-4348-9169-6ce79fc40a26"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6e14319a-4c9b-4079-8831-c996b8806352"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.3, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b157906b-7ba3-4aa5-b8be-cc38aefbacf1"], "isController": false}, {"data": [0.28, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9761904761904762, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.28, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.75, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.4318181818181818, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=27f0280d-93a4-45c0-bcde-190eb7529590"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=12ea1aba-c962-468f-b922-dd85e3bba0f3"], "isController": false}, {"data": [0.38095238095238093, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4b603258-9319-41f6-8530-84518d0e2012"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=22599ded-d2bc-4674-8865-59a834deae40"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c7647d7f-bb89-46b0-9787-d394bbd7e1ad"], "isController": false}, {"data": [0.8113207547169812, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e895027c-2081-4891-bc48-cc4b630d5fa3"], "isController": false}, {"data": [0.9217877094972067, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/912770ff-31bb-41a3-9de3-35baff8fb4c9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/99c37988-7357-40d8-9e15-ea2bfd79e57b"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/8a61f12b-9edd-4235-a78e-f28ede5cdcca"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8e934129-bcf8-4d27-83ff-870daaed0439"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=972134dc-0519-40c0-9c55-c63b0231226e"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b0961f71-4669-4348-9169-6ce79fc40a26"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b4a557ac-f8ab-411b-8fa5-5aa2ed631719"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b157906b-7ba3-4aa5-b8be-cc38aefbacf1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1319, 28, 2.122820318423048, 280.0075815011373, 81, 2435, 95.0, 697.0, 846.0, 1228.7999999999997, 5.194160802397426, 710.0130230894526, 3.787853732835445], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 53, 0, 0.0, 1266.9056603773581, 1012, 1586, 1249.0, 1508.8, 1566.1, 1586.0, 0.2452783909737552, 295.1521127349235, 1.206031932180525], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/27f0280d-93a4-45c0-bcde-190eb7529590", 3, 0, 0.0, 289.6666666666667, 194, 473, 202.0, 473.0, 473.0, 473.0, 0.03447602192674994, 0.028741240935679237, 0.022108646873599414], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6e14319a-4c9b-4079-8831-c996b8806352", 3, 0, 0.0, 350.6666666666667, 180, 573, 299.0, 573.0, 573.0, 573.0, 0.01900201421350663, 0.02619581061009134, 0.012185536458531272], "isController": false}, {"data": ["deleteBook", 16, 2, 12.5, 579.8750000000001, 90, 1317, 499.5, 1089.5000000000002, 1317.0, 1317.0, 0.08732289824699282, 0.017023274963433536, 0.05882996526185954], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 2, 12.5, 579.8750000000001, 90, 1317, 499.5, 1089.5000000000002, 1317.0, 1317.0, 0.08651220633161211, 0.016865233582957096, 0.05828379720998135], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/972134dc-0519-40c0-9c55-c63b0231226e", 3, 0, 0.0, 552.3333333333334, 186, 1019, 452.0, 1019.0, 1019.0, 1019.0, 0.019718161741508044, 0.02718307779143443, 0.012644784710537385], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 14, 0, 0.0, 120.21428571428572, 81, 248, 87.5, 247.0, 248.0, 248.0, 0.14841041841137248, 0.05563320232580327, 0.08375001987639533], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 14, 0, 0.0, 98.21428571428572, 84, 245, 87.0, 167.5, 245.0, 245.0, 0.14815912289799243, 0.11010653566930885, 0.07436893473590636], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 14, 0, 0.0, 153.21428571428572, 84, 688, 86.0, 473.0, 688.0, 688.0, 0.14841199168892846, 3.154148214550736, 0.08648394102743502], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 14, 0, 0.0, 178.2857142857143, 82, 607, 86.5, 474.5, 607.0, 607.0, 0.14840727195632586, 9.575509239015213, 0.08633626172682463], "isController": false}, {"data": ["goToProfile", 16, 2, 12.5, 248.24999999999997, 88, 1080, 190.0, 564.1000000000006, 1080.0, 1080.0, 0.08654683536087325, 0.1610233875918884, 0.05594061196726366], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 21, 0, 0.0, 97.95238095238095, 83, 266, 87.0, 118.60000000000001, 251.5999999999998, 266.0, 0.1196710755010514, 0.08893524263310558, 0.06006927031986369], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 21, 0, 0.0, 110.04761904761905, 82, 262, 86.0, 257.2, 261.6, 262.0, 0.1196710755010514, 0.04058042608601501, 0.06777131498566796], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 589.8333333333334, 576, 614, 586.5, 614.0, 614.0, 614.0, 0.05348308597406071, 15.725803081962829, 0.030502072469581493], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 698.1666666666666, 579, 789, 737.0, 789.0, 789.0, 789.0, 0.05338173277104575, 48.0329769824641, 0.030392138872577804], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4b603258-9319-41f6-8530-84518d0e2012", 1, 0, 0.0, 450.0, 450, 450, 450.0, 450.0, 450.0, 450.0, 2.2222222222222223, 0.4014756944444444, 1.5321180555555556], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 140.66666666666669, 83, 251, 89.0, 251.0, 251.0, 251.0, 0.05371723248818221, 0.09505432155135368, 0.029743819160936828], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 10, 0, 0.0, 87.1, 84, 91, 86.5, 90.9, 91.0, 91.0, 0.12072628935677032, 0.08971943964892795, 0.06059893821228511], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 10, 0, 0.0, 151.5, 83, 262, 86.5, 260.8, 262.0, 262.0, 0.12048773434864331, 0.03223988204250808, 0.06871566099571064], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 10, 0, 0.0, 102.5, 83, 247, 87.0, 231.60000000000005, 247.0, 247.0, 0.12072483189067158, 0.032539114845532575, 0.07097299687322685], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 10, 0, 0.0, 103.3, 84, 255, 87.0, 238.50000000000006, 255.0, 255.0, 0.1207233744597629, 0.03253872202235797, 0.07109003398362991], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 94.66666666666666, 85, 123, 88.5, 123.0, 123.0, 123.0, 0.053712423683598014, 0.03991714299142392, 0.030160784783270368], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 15, 0, 0.0, 506.80000000000007, 85, 781, 586.0, 776.8, 781.0, 781.0, 0.08617569500698023, 51.70177024626142, 0.04572473400435475], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 21, 0, 0.0, 135.61904761904762, 82, 778, 86.0, 258.8, 726.0999999999992, 778.0, 0.11967243943719762, 5.158408600530548, 0.06986457425104997], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d3e9c17f-62fb-4cf7-943f-5ab3c8c10356", 3, 0, 0.0, 582.3333333333334, 343, 967, 437.0, 967.0, 967.0, 967.0, 0.08709031265422243, 0.03940609849914361, 0.055848930966412164], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 15, 0, 0.0, 398.4, 83, 694, 434.0, 675.4, 694.0, 694.0, 0.0861766851850788, 16.900280289668565, 0.04580941631094846], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 21, 0, 0.0, 110.80952380952381, 82, 432, 87.0, 225.0000000000001, 414.69999999999976, 432.0, 0.11966971159599506, 1.7062839598422639, 0.06997984669455161], "isController": false}, {"data": ["deleteBooks", 16, 2, 12.5, 428.875, 91, 789, 440.0, 668.6000000000001, 789.0, 789.0, 0.08659039496043901, 0.016880476165993787, 0.05892839989067963], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c7647d7f-bb89-46b0-9787-d394bbd7e1ad", 1, 0, 0.0, 607.0, 607, 607, 607.0, 607.0, 607.0, 607.0, 1.6474464579901154, 0.2976343698517298, 1.1358371087314663], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d3e9c17f-62fb-4cf7-943f-5ab3c8c10356", 1, 0, 0.0, 295.0, 295, 295, 295.0, 295.0, 295.0, 295.0, 3.389830508474576, 0.6124205508474576, 2.337129237288136], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 10, 0, 0.0, 256.7, 169, 349, 255.5, 348.4, 349.0, 349.0, 0.12036301485279603, 0.18653916462049544, 0.2706992414120989], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e895027c-2081-4891-bc48-cc4b630d5fa3", 1, 0, 0.0, 373.0, 373, 373, 373.0, 373.0, 373.0, 373.0, 2.680965147453083, 0.4843540549597855, 1.848399798927614], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 541.6818181818181, 124, 2435, 448.5, 1088.8, 2239.5499999999975, 2435.0, 0.09932414434507013, 0.06101063163383702, 0.04490925667164792], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 15, 0, 0.0, 87.06666666666668, 81, 95, 87.0, 92.6, 95.0, 95.0, 0.08617569500698023, 0.0640426795901484, 0.04325615940780063], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 15, 0, 0.0, 174.86666666666665, 83, 260, 244.0, 258.8, 260.0, 260.0, 0.0861766851850788, 0.10934789025111885, 0.04432264407305485], "isController": false}, {"data": ["login", 22, 0, 0.0, 2105.681818181818, 1128, 4293, 1954.5, 2919.9, 4089.149999999997, 4293.0, 0.09558360306736471, 31.31707993450351, 0.187441957400126], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 21, 0, 0.0, 100.19047619047618, 84, 303, 90.0, 102.4, 283.1999999999997, 303.0, 0.12103467355219477, 0.0979860784909858, 0.04302404411425673], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/22599ded-d2bc-4674-8865-59a834deae40", 3, 0, 0.0, 300.0, 206, 487, 207.0, 487.0, 487.0, 487.0, 0.020057766367137353, 0.0237076008069908, 0.01286256502059264], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8e934129-bcf8-4d27-83ff-870daaed0439", 1, 0, 0.0, 198.0, 198, 198, 198.0, 198.0, 198.0, 198.0, 5.050505050505051, 0.91244476010101, 3.4820864898989896], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/12ea1aba-c962-468f-b922-dd85e3bba0f3", 3, 0, 0.0, 299.6666666666667, 197, 427, 275.0, 427.0, 427.0, 427.0, 0.026759194013076325, 0.02683759008928651, 0.017160030014895952], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b4a557ac-f8ab-411b-8fa5-5aa2ed631719", 1, 0, 0.0, 617.0, 617, 617, 617.0, 617.0, 617.0, 617.0, 1.6207455429497568, 0.2928104740680713, 1.1174280794165317], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 15, 0, 0.0, 606.0, 175, 870, 737.0, 868.2, 870.0, 870.0, 0.08613214968619186, 68.7404929396759, 0.1790214113757601], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8a61f12b-9edd-4235-a78e-f28ede5cdcca", 1, 0, 0.0, 494.0, 494, 494, 494.0, 494.0, 494.0, 494.0, 2.0242914979757085, 0.36571672570850206, 1.3956540991902835], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b0961f71-4669-4348-9169-6ce79fc40a26", 3, 0, 0.0, 429.33333333333337, 193, 901, 194.0, 901.0, 901.0, 901.0, 0.021292905203986034, 0.025167493097549898, 0.013654629964795731], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6e14319a-4c9b-4079-8831-c996b8806352", 1, 0, 0.0, 430.0, 430, 430, 430.0, 430.0, 430.0, 430.0, 2.3255813953488373, 0.42014898255813954, 1.6033793604651163], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 14, 0, 0.0, 308.0, 172, 778, 257.5, 683.0, 778.0, 778.0, 0.14802127277148688, 12.861939683313773, 0.3301981238303676], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, 40.0, 514.7, 87, 879, 684.0, 877.3, 879.0, 879.0, 0.08889204949509315, 63.81699127080074, 0.14382455820651402], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b157906b-7ba3-4aa5-b8be-cc38aefbacf1", 1, 0, 0.0, 413.0, 413, 413, 413.0, 413.0, 413.0, 413.0, 2.4213075060532687, 0.4374432506053269, 1.6693780266343827], "isController": false}, {"data": ["register", 25, 8, 32.0, 794.3599999999999, 131, 1888, 739.0, 1613.4000000000005, 1846.3, 1888.0, 0.10074957685177723, 0.031531469130329656, 0.04545537549367293], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 14, 0, 0.0, 89.71428571428572, 86, 97, 88.5, 95.0, 97.0, 97.0, 0.06706265568116498, 0.05206524537746695, 0.023838678386664112], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 21, 0, 0.0, 252.47619047619042, 167, 1045, 176.0, 377.6, 978.599999999999, 1045.0, 0.11961109307451771, 6.990663215032267, 0.2675508364944837], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 17, 0, 0.0, 351.8823529411764, 170, 1021, 199.0, 1008.2, 1021.0, 1021.0, 0.11553229807332903, 16.418786794063678, 0.2563571965578171], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 14, 0, 0.0, 86.0, 82, 90, 86.0, 89.5, 90.0, 90.0, 0.06608948516291058, 0.0491153302822021, 0.0331738236071641], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 14, 0, 0.0, 124.21428571428571, 81, 304, 86.0, 279.0, 304.0, 304.0, 0.06609229316652898, 0.024775389472441876, 0.037296780951256936], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 14, 0, 0.0, 157.78571428571428, 82, 594, 87.0, 426.0, 594.0, 594.0, 0.06603804734927995, 4.260895872445153, 0.038417781451799304], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 14, 0, 0.0, 133.35714285714286, 81, 587, 85.5, 423.0, 587.0, 587.0, 0.06609104513546303, 1.4046098946555947, 0.038513155068475045], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 105.5, 91, 120, 105.5, 120.0, 120.0, 120.0, 0.12168410805548795, 0.03588730530542711, 0.0752207425772694], "isController": false}, {"data": ["https://demoqa.com/books", 53, 0, 0.0, 820.8301886792455, 645, 1230, 698.0, 1153.0, 1210.0, 1230.0, 0.23841440922708745, 285.2265196950545, 0.47077532759489343], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 8, 32.0, 794.3599999999999, 131, 1888, 739.0, 1613.4000000000005, 1846.3, 1888.0, 0.09937473417258609, 0.031101186335576552, 0.04483508514427224], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 11, 0, 0.0, 157.0, 82, 356, 87.0, 337.00000000000006, 356.0, 356.0, 0.05789321333649114, 0.015604030157101129, 0.03409141371279703], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 11, 0, 0.0, 123.09090909090908, 81, 334, 86.0, 318.20000000000005, 334.0, 334.0, 0.05789290864499016, 0.015603948033220004, 0.03403469824637117], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 14, 0, 0.0, 161.1428571428571, 85, 606, 88.5, 435.0, 606.0, 606.0, 0.07125479697472491, 4.597490121349463, 0.04145263719093232], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 14, 0, 0.0, 133.64285714285714, 82, 429, 87.0, 342.0, 429.0, 429.0, 0.07125588497264282, 1.514376431479832, 0.04152285596131824], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 14, 0, 0.0, 98.92857142857143, 85, 255, 87.0, 172.0, 255.0, 255.0, 0.07125515963700585, 0.0529542739099233, 0.03576675005216896], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 11, 0, 0.0, 102.54545454545453, 83, 265, 87.0, 230.20000000000013, 265.0, 265.0, 0.057892603956696334, 0.015490794418100385, 0.03301687569405338], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 14, 0, 0.0, 112.14285714285714, 82, 259, 86.0, 254.0, 259.0, 259.0, 0.07125588497264282, 0.02671101603257412, 0.040210666115281846], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 11, 0, 0.0, 102.18181818181819, 83, 252, 88.0, 219.6000000000001, 252.0, 252.0, 0.05789108056333284, 0.043022570613961225, 0.02905860879839168], "isController": false}, {"data": ["deleteAccount", 16, 2, 12.5, 447.8125, 87, 901, 462.5, 671.4000000000002, 901.0, 901.0, 0.08776067663481685, 0.01680865498535494, 0.059724825712781246], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 11, 0, 0.0, 90.90909090909089, 87, 100, 90.0, 99.0, 100.0, 100.0, 0.05873276059992845, 0.046229106487834314, 0.020877660994505817], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1095.318181818182, 786, 1944, 989.0, 1610.3999999999999, 1898.9999999999993, 1944.0, 0.09596091773532234, 0.04966727187472739, 0.04413827368489924], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=27f0280d-93a4-45c0-bcde-190eb7529590", 1, 0, 0.0, 494.0, 494, 494, 494.0, 494.0, 494.0, 494.0, 2.0242914979757085, 0.36571672570850206, 1.3956540991902835], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 11, 0, 0.0, 277.0909090909091, 170, 514, 181.0, 500.40000000000003, 514.0, 514.0, 0.057865195137219425, 0.08967975066676485, 0.13014018007911748], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=12ea1aba-c962-468f-b922-dd85e3bba0f3", 1, 0, 0.0, 789.0, 789, 789, 789.0, 789.0, 789.0, 789.0, 1.2674271229404308, 0.2289785329531052, 0.8738315906210392], "isController": false}, {"data": ["addBook", 63, 12, 19.047619047619047, 851.8253968253969, 429, 1941, 769.0, 1394.8, 1514.3999999999996, 1941.0, 0.2936898635041396, 90.37810239054225, 1.0674756103388154], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/4b603258-9319-41f6-8530-84518d0e2012", 3, 0, 0.0, 328.6666666666667, 189, 482, 315.0, 482.0, 482.0, 482.0, 0.06169919585381404, 0.03966663795940193, 0.03956621609115028], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=22599ded-d2bc-4674-8865-59a834deae40", 1, 0, 0.0, 514.0, 514, 514, 514.0, 514.0, 514.0, 514.0, 1.9455252918287937, 0.3514865029182879, 1.3413484922178989], "isController": false}, {"data": ["https://demoqa.com/books-0", 53, 0, 0.0, 158.84905660377362, 83, 450, 89.0, 360.4, 391.4999999999999, 450.0, 0.23906071691151598, 0.17766133356412467, 0.11556157702265664], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c7647d7f-bb89-46b0-9787-d394bbd7e1ad", 3, 0, 0.0, 342.6666666666667, 191, 502, 335.0, 502.0, 502.0, 502.0, 0.03429433686183955, 0.02858977757264684, 0.021992136594343722], "isController": false}, {"data": ["https://demoqa.com/books-3", 53, 0, 0.0, 492.811320754717, 402, 783, 435.0, 611.2, 701.5, 783.0, 0.2390154367894364, 70.27847447551896, 0.12020795893218726], "isController": false}, {"data": ["https://demoqa.com/books-1", 53, 0, 0.0, 131.07547169811323, 83, 275, 89.0, 264.6, 267.9, 275.0, 0.23937599645904187, 0.42358330623416396, 0.11641527952793247], "isController": false}, {"data": ["https://demoqa.com/books-2", 53, 0, 0.0, 659.7358490566038, 562, 851, 608.0, 784.4, 818.8, 851.0, 0.23882157324837894, 214.8920714124381, 0.11987723500944021], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 17, 0, 0.0, 121.29411764705884, 85, 274, 89.0, 269.2, 274.0, 274.0, 0.11594914606864189, 0.08662216478760844, 0.04121629801658754], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e895027c-2081-4891-bc48-cc4b630d5fa3", 3, 0, 0.0, 292.3333333333333, 183, 416, 278.0, 416.0, 416.0, 416.0, 0.06119451697127937, 0.02768892532229112, 0.03924257761504569], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 12, 6.70391061452514, 155.72067039106153, 83, 1583, 91.0, 297.0, 393.0, 1155.7999999999938, 0.7560813864589625, 1.5612204497311475, 0.3670807800626829], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 14, 0, 0.0, 90.42857142857143, 86, 115, 88.5, 104.0, 115.0, 115.0, 0.06634536553926934, 0.05137878405531308, 0.023583704156537152], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/912770ff-31bb-41a3-9de3-35baff8fb4c9", 1, 0, 0.0, 289.0, 289, 289, 289.0, 289.0, 289.0, 289.0, 3.4602076124567476, 1.1049686418685123, 2.064635596885813], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 14, 0, 0.0, 101.14285714285715, 86, 254, 89.0, 174.5, 254.0, 254.0, 0.1435823803907492, 0.11652046689913338, 0.05103904927952413], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/99c37988-7357-40d8-9e15-ea2bfd79e57b", 1, 0, 0.0, 209.0, 209, 209, 209.0, 209.0, 209.0, 209.0, 4.784688995215311, 1.5279231459330145, 2.854926734449761], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8a61f12b-9edd-4235-a78e-f28ede5cdcca", 3, 0, 0.0, 598.6666666666666, 208, 1080, 508.0, 1080.0, 1080.0, 1080.0, 0.04173332405926132, 0.027319568581762536, 0.026762580858315364], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 14, 0, 0.0, 257.8571428571429, 168, 678, 178.0, 513.0, 678.0, 678.0, 0.06600971285774906, 5.73574952702862, 0.14725101961431467], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8e934129-bcf8-4d27-83ff-870daaed0439", 3, 0, 0.0, 278.6666666666667, 179, 475, 182.0, 475.0, 475.0, 475.0, 0.11308379509216329, 0.0511674723887067, 0.0725179284933469], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 14, 0, 0.0, 274.07142857142856, 173, 694, 177.5, 604.5, 694.0, 694.0, 0.07122325948159641, 6.188767670681454, 0.1588811271080813], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=972134dc-0519-40c0-9c55-c63b0231226e", 1, 0, 0.0, 429.0, 429, 429, 429.0, 429.0, 429.0, 429.0, 2.331002331002331, 0.4211283508158508, 1.6071168414918415], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b0961f71-4669-4348-9169-6ce79fc40a26", 1, 0, 0.0, 548.0, 548, 548, 548.0, 548.0, 548.0, 548.0, 1.8248175182481752, 0.3296789461678832, 1.2581261405109487], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 10, 0, 0.0, 88.6, 84, 94, 89.0, 93.7, 94.0, 94.0, 0.12035722022964157, 0.09978835935055244, 0.042783230628505406], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 15, 0, 0.0, 113.00000000000001, 83, 268, 91.0, 263.2, 268.0, 268.0, 0.08147303242626691, 0.06325298904187714, 0.028961116995274563], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b4a557ac-f8ab-411b-8fa5-5aa2ed631719", 3, 0, 0.0, 336.6666666666667, 213, 425, 372.0, 425.0, 425.0, 425.0, 0.04612900745752287, 0.028695486084416084, 0.029581427308372415], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b157906b-7ba3-4aa5-b8be-cc38aefbacf1", 3, 0, 0.0, 286.0, 182, 432, 244.0, 432.0, 432.0, 432.0, 0.02625131256562828, 0.026499127690759537, 0.01683433781064053], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 17, 0, 0.0, 118.76470588235294, 85, 268, 89.0, 262.4, 268.0, 268.0, 0.11560457794128648, 0.08591316778644434, 0.058028079161934816], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 17, 0, 0.0, 128.23529411764707, 83, 270, 86.0, 268.4, 270.0, 270.0, 0.11560064736362523, 0.05135888135973562, 0.0647863003032817], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 17, 0, 0.0, 185.0, 82, 753, 87.0, 745.8, 753.0, 753.0, 0.11560064736362523, 12.264864776992752, 0.06679178028396959], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 17, 0, 0.0, 205.64705882352945, 82, 664, 89.0, 603.1999999999999, 664.0, 664.0, 0.1156022195626156, 4.026421057284299, 0.06690558146216406], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 28.571428571428573, 0.6065200909780136], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 7.142857142857143, 0.1516300227445034], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 7.142857142857143, 0.1516300227445034], "isController": false}, {"data": ["401/Unauthorized", 16, 57.142857142857146, 1.2130401819560273], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1319, 28, "401/Unauthorized", 16, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 12, "401/Unauthorized", 12, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
