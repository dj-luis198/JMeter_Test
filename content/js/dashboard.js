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

    var data = {"OkPercent": 96.09144542772862, "KoPercent": 3.9085545722713864};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7993024730500952, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4732142857142857, 500, 1500, "see books"], "isController": true}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/8fcc7684-c683-4e0a-9f74-34c70d568cf0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8fcc7684-c683-4e0a-9f74-34c70d568cf0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9633bf96-0a92-46a2-82af-e27e6ec65127"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=68db1434-ca3c-4c8d-998d-3634f44b4625"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.6071428571428571, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6071428571428571, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/9633bf96-0a92-46a2-82af-e27e6ec65127"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/b019644e-db48-4e46-96b4-b02d478773b1"], "isController": false}, {"data": [0.3125, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.5714285714285714, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/68db1434-ca3c-4c8d-998d-3634f44b4625"], "isController": false}, {"data": [0.8181818181818182, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [0.28688524590163933, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e9db6c88-0691-418c-8361-836dc28bf940"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b56168fc-f8b1-4506-aa71-d6d0d0f12911"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.7946428571428571, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.71875, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.5, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.851123595505618, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/01331f80-fbc7-42f5-93ed-3f3f593a05cd"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e9db6c88-0691-418c-8361-836dc28bf940"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b56168fc-f8b1-4506-aa71-d6d0d0f12911"], "isController": false}, {"data": [0.8958333333333334, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.08333333333333333, 500, 1500, "login"], "isController": true}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/32bff794-a3fc-4273-a3a1-2667e9bc2db9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=780b5dbc-c2d7-4e66-8be0-afceee24a6d4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/780b5dbc-c2d7-4e66-8be0-afceee24a6d4"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d2bc8c96-0f16-4b4e-a5d9-2db19f5b1575"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [0.71875, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5cc7558f-9467-4140-86b7-84cd6101bfec"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/44f360ab-672a-4142-9f07-efbca880e0d6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b019644e-db48-4e46-96b4-b02d478773b1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d2bc8c96-0f16-4b4e-a5d9-2db19f5b1575"], "isController": false}, {"data": [0.2894736842105263, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/75cbc0f7-6b6d-45b5-be94-d6ec34793c76"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=44f360ab-672a-4142-9f07-efbca880e0d6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=75cbc0f7-6b6d-45b5-be94-d6ec34793c76"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.3125, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1356, 53, 3.9085545722713864, 268.03539823008805, 82, 2797, 93.0, 698.0, 837.0, 1118.3000000000006, 5.249790937529037, 735.1731924686213, 3.8537650965365318], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 0, 0.0, 1252.8214285714287, 1012, 1620, 1221.0, 1488.7, 1514.35, 1620.0, 0.251685393258427, 302.8621313202247, 1.2375351123595506], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 216.35294117647055, 168, 693, 177.0, 413.7999999999997, 693.0, 693.0, 0.1586620125809643, 11.39701464590372, 0.3544466341487316], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 14, 0, 0.0, 90.78571428571429, 86, 97, 90.0, 96.5, 97.0, 97.0, 0.06915834296610253, 0.05369226822075343, 0.02458362972623176], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8fcc7684-c683-4e0a-9f74-34c70d568cf0", 3, 0, 0.0, 565.0, 331, 923, 441.0, 923.0, 923.0, 923.0, 0.07522756337922214, 0.03403851337796836, 0.04824163406805587], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 20, 0, 0.0, 253.19999999999996, 171, 351, 179.0, 351.0, 351.0, 351.0, 0.09592188121993449, 0.14866018114847268, 0.21573055903272376], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8fcc7684-c683-4e0a-9f74-34c70d568cf0", 1, 0, 0.0, 2797.0, 2797, 2797, 2797.0, 2797.0, 2797.0, 2797.0, 0.3575259206292456, 0.06459208526993207, 0.24649736324633534], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 13, 0, 0.0, 101.99999999999999, 85, 264, 89.0, 195.99999999999994, 264.0, 264.0, 0.06372517781775579, 0.04735826203057828, 0.0319870521468032], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9633bf96-0a92-46a2-82af-e27e6ec65127", 1, 0, 0.0, 511.0, 511, 511, 511.0, 511.0, 511.0, 511.0, 1.9569471624266144, 0.35355002446183953, 1.349223336594912], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=68db1434-ca3c-4c8d-998d-3634f44b4625", 1, 0, 0.0, 637.0, 637, 637, 637.0, 637.0, 637.0, 637.0, 1.5698587127158556, 0.28361705259026687, 1.082343995290424], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 13, 0, 0.0, 125.15384615384616, 82, 261, 87.0, 260.2, 261.0, 261.0, 0.06372642734942181, 0.017051797943107006, 0.03634397809771712], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 13, 0, 0.0, 138.53846153846152, 83, 261, 90.0, 257.0, 261.0, 261.0, 0.06372705213363072, 0.017176432020392655, 0.03746453650824775], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 13, 0, 0.0, 113.46153846153847, 84, 260, 88.0, 260.0, 260.0, 260.0, 0.0637267397399949, 0.0171763478205455, 0.03752658599923528], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 4, 4, 100.0, 89.25, 88, 91, 89.0, 91.0, 91.0, 91.0, 0.03527741275454858, 0.010404080714720383, 0.021807228782841068], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 813.482142857143, 664, 1242, 719.0, 1117.0, 1149.45, 1242.0, 0.25143000817147526, 300.79770098686276, 0.4964760512917217], "isController": false}, {"data": ["deleteBook", 14, 4, 28.571428571428573, 374.8571428571429, 86, 621, 452.0, 588.5, 621.0, 621.0, 0.07792930698580573, 0.01662303437239076, 0.05190213609796827], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 4, 28.571428571428573, 374.8571428571429, 86, 621, 452.0, 588.5, 621.0, 621.0, 0.07944659769945353, 0.01694668636753131, 0.0529126754209251], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9633bf96-0a92-46a2-82af-e27e6ec65127", 3, 0, 0.0, 492.3333333333333, 187, 894, 396.0, 894.0, 894.0, 894.0, 0.052918452664444095, 0.03402146614982978, 0.033935335855779576], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b019644e-db48-4e46-96b4-b02d478773b1", 3, 0, 0.0, 1163.0, 316, 2405, 768.0, 2405.0, 2405.0, 2405.0, 0.03371203182415804, 0.03381079754239288, 0.021618718324736764], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 11, 45.833333333333336, 554.875, 154, 1773, 468.5, 964.5, 1594.0, 1773.0, 0.1052110138396321, 0.03241608873672259, 0.04746825038467777], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 6, 0, 0.0, 113.33333333333334, 84, 249, 87.0, 249.0, 249.0, 249.0, 0.029120276448491085, 0.007848824511507363, 0.017147975291445433], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 15, 0, 0.0, 109.53333333333335, 83, 263, 87.0, 261.2, 263.0, 263.0, 0.10311191767544493, 0.02759049359674991, 0.05880601554927718], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 6, 0, 0.0, 85.33333333333333, 83, 89, 84.0, 89.0, 89.0, 89.0, 0.029120841786466574, 0.007848976887758569, 0.01711986987837195], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 15, 0, 0.0, 98.6, 82, 256, 88.0, 160.00000000000006, 256.0, 256.0, 0.10310341272296113, 0.07662275105680998, 0.05175308021445509], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 15, 0, 0.0, 138.46666666666664, 83, 343, 88.0, 297.40000000000003, 343.0, 343.0, 0.10311120887581285, 0.027791693017308938, 0.06071880757042496], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 15, 0, 0.0, 133.4, 82, 271, 88.0, 263.8, 271.0, 271.0, 0.10311191767544493, 0.027791884060959764, 0.06061852972716586], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 14, 0, 0.0, 123.07142857142857, 84, 575, 88.0, 336.0, 575.0, 575.0, 0.06723334774047927, 4.338018844847045, 0.03911315012246074], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 14, 0, 0.0, 133.57142857142856, 83, 580, 87.0, 415.5, 580.0, 580.0, 0.06718301613352146, 1.4278171728187115, 0.039149478011958574], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 14, 0, 0.0, 87.42857142857144, 85, 93, 87.0, 92.5, 93.0, 93.0, 0.0672323791137812, 0.04996468799373778, 0.0337475027973472], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 6, 0, 0.0, 145.5, 87, 262, 89.5, 262.0, 262.0, 262.0, 0.02911999378773466, 0.007791873337733688, 0.01660749645706742], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 14, 0, 0.0, 110.07142857142857, 83, 261, 85.0, 256.0, 261.0, 261.0, 0.06723463928616022, 0.025203609899820387, 0.03794142242083121], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 6, 0, 0.0, 116.83333333333334, 84, 263, 88.5, 263.0, 263.0, 263.0, 0.029120135117426945, 0.021641037914415923, 0.014616942822614696], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 6, 0, 0.0, 120.66666666666666, 90, 254, 92.5, 254.0, 254.0, 254.0, 0.028722426470588234, 0.022607691147748164, 0.010209925034466912], "isController": false}, {"data": ["deleteAccount", 14, 4, 28.571428571428573, 411.07142857142856, 84, 768, 429.0, 740.0, 768.0, 768.0, 0.07885769003295125, 0.016204991269327174, 0.053653592953502124], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 24, 0, 0.0, 968.5416666666666, 740, 1369, 929.5, 1238.5, 1361.25, 1369.0, 0.10477832834908646, 0.05423097072755451, 0.048193938137128634], "isController": false}, {"data": ["goToProfile", 14, 4, 28.571428571428573, 178.71428571428572, 84, 331, 183.0, 323.5, 331.0, 331.0, 0.07786256145580743, 0.11818967632811284, 0.050315204333607706], "isController": true}, {"data": ["https://demoqa.com/books?book=9781593277574", 6, 0, 0.0, 263.3333333333333, 174, 521, 180.5, 521.0, 521.0, 521.0, 0.02910742093696788, 0.04511081740914846, 0.06546327189241898], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 87.05882352941177, 83, 89, 88.0, 89.0, 89.0, 89.0, 0.15879391352270286, 0.11800992987380554, 0.07970710112370046], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 97.4705882352941, 84, 261, 88.0, 125.79999999999988, 261.0, 261.0, 0.15879094704788949, 0.05651819323924191, 0.08977599384451564], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/68db1434-ca3c-4c8d-998d-3634f44b4625", 3, 0, 0.0, 337.0, 179, 614, 218.0, 614.0, 614.0, 614.0, 0.027291831554815644, 0.02737178809257389, 0.017501597709305605], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 11, 0, 0.0, 482.54545454545456, 405, 608, 445.0, 602.4, 608.0, 608.0, 0.06046680372475511, 17.779247981920424, 0.034484973999274394], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 11, 0, 0.0, 751.0000000000001, 600, 861, 747.0, 845.4000000000001, 861.0, 861.0, 0.06038481596354953, 54.33436354918618, 0.034379245807372436], "isController": false}, {"data": ["addBook", 61, 26, 42.622950819672134, 737.2295081967213, 433, 1487, 616.0, 1269.4, 1366.3999999999999, 1487.0, 0.272901343927274, 65.32918881892996, 0.993496503731143], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/-1", 11, 0, 0.0, 177.5454545454545, 84, 262, 248.0, 261.8, 262.0, 262.0, 0.060548347855762824, 0.10714219366664281, 0.033526282455290546], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e9db6c88-0691-418c-8361-836dc28bf940", 3, 0, 0.0, 301.3333333333333, 204, 495, 205.0, 495.0, 495.0, 495.0, 0.08520064752492118, 0.03855107423816421, 0.05463713399221835], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 16, 0, 0.0, 98.25, 84, 270, 86.0, 144.0000000000001, 270.0, 270.0, 0.09468520129482014, 0.07036663885288878, 0.04752753268118901], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 16, 0, 0.0, 108.81249999999999, 83, 258, 88.0, 252.4, 258.0, 258.0, 0.09468912377052091, 0.03422540228082427, 0.053505365470427405], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 16, 0, 0.0, 184.625, 83, 802, 88.5, 424.7000000000004, 802.0, 802.0, 0.0946896841507223, 5.349048229968693, 0.055158590425689304], "isController": false}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 147.41071428571428, 84, 365, 89.0, 347.70000000000005, 357.15, 365.0, 0.25208873523480263, 0.1873432885875828, 0.1218593007238548], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b56168fc-f8b1-4506-aa71-d6d0d0f12911", 3, 0, 0.0, 297.6666666666667, 200, 409, 284.0, 409.0, 409.0, 409.0, 0.02750628060073717, 0.02758686540718464, 0.017639118744613352], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 16, 0, 0.0, 150.87500000000003, 84, 603, 88.5, 364.30000000000024, 603.0, 603.0, 0.0946880030300161, 1.764014841604725, 0.055250079893002554], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 511.94642857142827, 406, 795, 444.0, 679.1000000000001, 703.25, 795.0, 0.2520240682985225, 74.10344406640834, 0.12675038591185459], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 11, 0, 0.0, 133.27272727272728, 83, 260, 87.0, 260.0, 260.0, 260.0, 0.06060305549587072, 0.045038012922224244, 0.0340300360450446], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 16, 0, 0.0, 451.5625, 84, 837, 591.0, 819.5, 837.0, 837.0, 0.08672838836972312, 43.90680242764955, 0.04679436970143752], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 148.94642857142856, 83, 350, 90.0, 261.3, 281.6499999999999, 350.0, 0.25211937852573196, 0.4461331190318616, 0.12261274463458448], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 115.94117647058823, 82, 598, 86.0, 191.59999999999962, 598.0, 598.0, 0.15879243027144166, 8.44508824947692, 0.09254986199069662], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 16, 0, 0.0, 368.125, 85, 698, 501.5, 641.3000000000001, 698.0, 698.0, 0.08672697805265413, 14.354320612698999, 0.04687830307826568], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 658.2321428571428, 573, 874, 606.5, 784.2, 814.5, 874.0, 0.2518574486840448, 226.62177504407504, 0.12642063342148344], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 20, 0, 0.0, 98.55000000000001, 86, 254, 90.0, 103.80000000000003, 246.5499999999999, 254.0, 0.08994787520631795, 0.06719738723909495, 0.03197365876474583], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 127.47058823529412, 83, 603, 87.0, 326.19999999999976, 603.0, 603.0, 0.15879688010835552, 2.786845108822568, 0.0927075305917519], "isController": false}, {"data": ["deleteBooks", 14, 4, 28.571428571428573, 561.0000000000001, 88, 2797, 415.0, 1951.5, 2797.0, 2797.0, 0.07961738161179702, 0.016983116139011947, 0.053270781558339635], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books", 178, 26, 14.606741573033707, 128.22471910112355, 84, 858, 91.0, 226.99999999999983, 271.14999999999964, 510.4000000000035, 0.7251454364723711, 1.5597636771901022, 0.3470451405580361], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 13, 0, 0.0, 104.46153846153844, 85, 263, 91.0, 198.19999999999993, 263.0, 263.0, 0.06507385882977179, 0.05039411137891507, 0.02313172325589544], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/01331f80-fbc7-42f5-93ed-3f3f593a05cd", 1, 0, 0.0, 441.0, 441, 441, 441.0, 441.0, 441.0, 441.0, 2.2675736961451247, 0.7241177721088435, 1.3530151643990929], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 16, 0, 0.0, 295.99999999999994, 169, 887, 182.5, 636.4000000000003, 887.0, 887.0, 0.0946364776303026, 7.21363431614794, 0.2113263043568268], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e9db6c88-0691-418c-8361-836dc28bf940", 1, 0, 0.0, 177.0, 177, 177, 177.0, 177.0, 177.0, 177.0, 5.649717514124294, 1.020700918079096, 3.895215395480226], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 15, 0, 0.0, 102.33333333333333, 88, 269, 90.0, 167.00000000000006, 269.0, 269.0, 0.1071451531104238, 0.08695080296363493, 0.03808675364472095], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b56168fc-f8b1-4506-aa71-d6d0d0f12911", 1, 0, 0.0, 1106.0, 1106, 1106, 1106.0, 1106.0, 1106.0, 1106.0, 0.9041591320072332, 0.16334906193490054, 0.6233753390596745], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 24, 0, 0.0, 416.0416666666666, 93, 1239, 349.5, 901.0, 1219.75, 1239.0, 0.10210463172135646, 0.06271856772727853, 0.046166449694324256], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 16, 0, 0.0, 90.125, 84, 97, 89.5, 96.3, 97.0, 97.0, 0.08672603786675628, 0.06445167462558743, 0.04353240572608665], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 16, 0, 0.0, 120.06250000000004, 84, 264, 88.5, 261.2, 264.0, 264.0, 0.08672838836972312, 0.09647897988443442, 0.045365129902864204], "isController": false}, {"data": ["login", 24, 0, 0.0, 2092.875, 1090, 3630, 2072.0, 2934.0, 3512.5, 3630.0, 0.10474220325224541, 57.569542924391406, 0.23763898799392497], "isController": true}, {"data": ["https://demoqa.com/books?book=9781593275846", 13, 0, 0.0, 269.7692307692308, 172, 526, 184.0, 455.99999999999994, 526.0, 526.0, 0.0636983247340595, 0.0987199622587426, 0.14325902525638576], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 103.76470588235294, 86, 265, 91.0, 154.5999999999999, 265.0, 265.0, 0.15196209886475373, 0.12302400386609456, 0.05401777733083043], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 14, 0, 0.0, 235.14285714285717, 173, 666, 177.0, 505.0, 666.0, 666.0, 0.067151113989016, 5.83492873438137, 0.14979719764011798], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/32bff794-a3fc-4273-a3a1-2667e9bc2db9", 1, 0, 0.0, 180.0, 180, 180, 180.0, 180.0, 180.0, 180.0, 5.555555555555555, 1.7740885416666667, 3.3148871527777777], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=780b5dbc-c2d7-4e66-8be0-afceee24a6d4", 1, 0, 0.0, 459.0, 459, 459, 459.0, 459.0, 459.0, 459.0, 2.1786492374727673, 0.3936036220043573, 1.502076525054466], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/780b5dbc-c2d7-4e66-8be0-afceee24a6d4", 3, 0, 0.0, 258.3333333333333, 174, 417, 184.0, 417.0, 417.0, 417.0, 0.018120537817562427, 0.02498062423742737, 0.011620266764517571], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d2bc8c96-0f16-4b4e-a5d9-2db19f5b1575", 3, 0, 0.0, 358.33333333333337, 181, 712, 182.0, 712.0, 712.0, 712.0, 0.03167965532535006, 0.02610065352488965, 0.020315403968404824], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 16, 0, 0.0, 121.62500000000001, 87, 264, 91.0, 257.7, 264.0, 264.0, 0.0961590470638436, 0.07972561616914377, 0.034181536260975656], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 16, 0, 0.0, 545.8750000000001, 174, 936, 700.0, 912.2, 936.0, 936.0, 0.08668422022126147, 58.39253615849397, 0.18247917208443043], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5cc7558f-9467-4140-86b7-84cd6101bfec", 1, 0, 0.0, 316.0, 316, 316, 316.0, 316.0, 316.0, 316.0, 3.1645569620253164, 1.0105567642405062, 1.8882268591772151], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/44f360ab-672a-4142-9f07-efbca880e0d6", 3, 0, 0.0, 496.0, 189, 837, 462.0, 837.0, 837.0, 837.0, 0.07827175954915466, 0.03541593286892089, 0.050193804137967014], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b019644e-db48-4e46-96b4-b02d478773b1", 1, 0, 0.0, 435.0, 435, 435, 435.0, 435.0, 435.0, 435.0, 2.2988505747126435, 0.41531968390804597, 1.5849497126436782], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 16, 0, 0.0, 91.81249999999999, 87, 102, 92.0, 98.5, 102.0, 102.0, 0.08354567859977442, 0.0648621235222858, 0.029697877939763567], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d2bc8c96-0f16-4b4e-a5d9-2db19f5b1575", 1, 0, 0.0, 696.0, 696, 696, 696.0, 696.0, 696.0, 696.0, 1.4367816091954022, 0.25957480244252873, 0.9905935704022989], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 19, 8, 42.10526315789474, 549.4736842105261, 84, 1032, 829.0, 1007.0, 1032.0, 1032.0, 0.10425068448804684, 72.21809706150242, 0.16517967982694387], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 15, 0, 0.0, 274.7333333333334, 169, 517, 184.0, 466.0, 517.0, 517.0, 0.10304108591565743, 0.15969355795717613, 0.2317418172497647], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/75cbc0f7-6b6d-45b5-be94-d6ec34793c76", 3, 0, 0.0, 357.33333333333337, 182, 693, 197.0, 693.0, 693.0, 693.0, 0.02192822162122652, 0.025918415594620277, 0.014062043162049558], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=44f360ab-672a-4142-9f07-efbca880e0d6", 1, 0, 0.0, 284.0, 284, 284, 284.0, 284.0, 284.0, 284.0, 3.5211267605633805, 0.6361410651408451, 2.4276518485915495], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 20, 0, 0.0, 87.55, 84, 90, 88.0, 89.0, 89.95, 90.0, 0.09604256606528012, 0.07137538356999822, 0.04820886616948631], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 20, 0, 0.0, 137.64999999999998, 83, 262, 87.5, 261.0, 261.95, 262.0, 0.09596376408268238, 0.025677804061186495, 0.05472933420340479], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=75cbc0f7-6b6d-45b5-be94-d6ec34793c76", 1, 0, 0.0, 395.0, 395, 395, 395.0, 395.0, 395.0, 395.0, 2.5316455696202533, 0.4573773734177215, 1.7454509493670884], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 20, 0, 0.0, 111.35000000000001, 83, 260, 87.0, 251.3, 259.6, 260.0, 0.09604256606528012, 0.025886472884782533, 0.05646252419072132], "isController": false}, {"data": ["register", 24, 11, 45.833333333333336, 554.875, 154, 1773, 468.5, 964.5, 1594.0, 1773.0, 0.10754278186290983, 0.033134519216550834, 0.048520278535805025], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 20, 0, 0.0, 129.5, 83, 261, 87.0, 261.0, 261.0, 261.0, 0.09604533339736356, 0.025887218767258142, 0.056557945350205294], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 11, 20.754716981132077, 0.8112094395280236], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 4, 7.547169811320755, 0.2949852507374631], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 4, 7.547169811320755, 0.2949852507374631], "isController": false}, {"data": ["401/Unauthorized", 34, 64.15094339622641, 2.5073746312684366], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1356, 53, "401/Unauthorized", 34, "406/Not Acceptable", 11, "Test failed: code expected to contain /200/", 4, "Test failed: code expected to contain /204/", 4, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 4, 4, "401/Unauthorized", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 4, "401/Unauthorized", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 11, "406/Not Acceptable", 11, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 178, 26, "401/Unauthorized", 26, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 19, 8, "Test failed: code expected to contain /200/", 4, "Test failed: code expected to contain /204/", 4, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
